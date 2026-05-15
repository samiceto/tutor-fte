from rank_bm25 import BM25Okapi


class SearchService:
    def __init__(self) -> None:
        self._sections: list[dict] = []
        self._index: BM25Okapi | None = None

    def build_index(self, sections: list[dict]) -> None:
        self._sections = sections
        tokenised = [s["text"].lower().split() for s in sections]
        self._index = BM25Okapi(tokenised)

    def query(self, q: str, limit: int = 3) -> list[dict]:
        if not self._index or not self._sections:
            return []
        tokens = q.lower().split()
        scores = self._index.get_scores(tokens)
        ranked = sorted(
            enumerate(scores), key=lambda x: x[1], reverse=True
        )[:limit]
        return [
            {**self._sections[i], "score": round(float(s), 4)}
            for i, s in ranked
            if s > 0
        ]


search_service = SearchService()
