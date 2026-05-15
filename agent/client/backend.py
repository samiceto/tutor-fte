import httpx


class BackendClient:
    def __init__(self, base_url: str, api_key: str, user_id: str) -> None:
        self._base = base_url.rstrip("/")
        self._headers = {
            "X-API-Key": api_key,
            "X-User-Id": user_id,
        }

    def _get(self, path: str, **params) -> dict | list:
        with httpx.Client(timeout=15) as c:
            r = c.get(f"{self._base}{path}", headers=self._headers, params=params)
            r.raise_for_status()
            return r.json()

    def _post(self, path: str, json: dict) -> dict:
        with httpx.Client(timeout=15) as c:
            r = c.post(f"{self._base}{path}", headers=self._headers, json=json)
            r.raise_for_status()
            return r.json()

    def _put(self, path: str, json: dict) -> dict:
        with httpx.Client(timeout=15) as c:
            r = c.put(f"{self._base}{path}", headers=self._headers, json=json)
            r.raise_for_status()
            return r.json()

    def list_chapters(self) -> dict:
        return self._get("/chapters")

    def get_chapter(self, chapter_id: str) -> dict:
        return self._get(f"/chapters/{chapter_id}")

    def get_next_chapter(self, chapter_id: str) -> dict:
        return self._get(f"/chapters/{chapter_id}/next")

    def get_previous_chapter(self, chapter_id: str) -> dict:
        return self._get(f"/chapters/{chapter_id}/previous")

    def search(self, query: str, limit: int = 3) -> dict:
        return self._get("/search", q=query, limit=limit)

    def get_quiz(self, chapter_id: str) -> dict:
        return self._get(f"/quizzes/{chapter_id}")

    def submit_quiz(self, quiz_id: str, user_id: str, answers: list[str]) -> dict:
        return self._post(
            f"/quizzes/{quiz_id}/submit",
            {"user_id": user_id, "answers": answers},
        )

    def get_progress(self, user_id: str) -> dict:
        return self._get(f"/progress/{user_id}")

    def update_progress(self, user_id: str, chapter_id: str) -> dict:
        return self._put(f"/progress/{user_id}", {"chapter_id": chapter_id})

    def check_access(self, chapter_id: str, user_id: str) -> dict:
        headers = {"X-API-Key": self._headers["X-API-Key"]}
        with httpx.Client(timeout=15) as c:
            r = c.get(
                f"{self._base}/access/check",
                headers=headers,
                params={"chapter_id": chapter_id, "user_id": user_id},
            )
            r.raise_for_status()
            return r.json()
