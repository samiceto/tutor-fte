"""Unit tests for the BM25 search service."""
import pytest
from app.services.search_service import SearchService


SECTIONS = [
    {"id": "s1", "chapter_id": "ch-001", "section_title": "Intro", "text": "containers share the host kernel"},
    {"id": "s2", "chapter_id": "ch-002", "section_title": "Docker", "text": "docker build creates an image from a dockerfile"},
    {"id": "s3", "chapter_id": "ch-003", "section_title": "Layers", "text": "image layers are cached for faster builds"},
]


def test_query_returns_results():
    svc = SearchService()
    svc.build_index(SECTIONS)
    results = svc.query("docker", limit=3)
    assert len(results) > 0


def test_query_respects_limit():
    svc = SearchService()
    svc.build_index(SECTIONS)
    results = svc.query("docker build image", limit=1)
    assert len(results) == 1


def test_query_result_shape():
    svc = SearchService()
    svc.build_index(SECTIONS)
    results = svc.query("containers")
    r = results[0]
    assert "id" in r
    assert "chapter_id" in r
    assert "text" in r
    assert "score" in r


def test_query_most_relevant_first():
    svc = SearchService()
    svc.build_index(SECTIONS)
    results = svc.query("docker dockerfile image")
    assert results[0]["chapter_id"] in ("ch-002", "ch-003")


def test_no_index_returns_empty():
    svc = SearchService()
    assert svc.query("anything") == []
