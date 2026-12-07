import json

import pytest

from bioshield import demo_db, verified_public_preview


class Response:
    def __init__(self, value):
        self.payload = json.dumps(value).encode()

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def read(self, limit):
        return self.payload[:limit]


def test_both_feeds_use_primary_and_keep_preview_redacted(monkeypatch):
    monkeypatch.setenv('BIOSHIELD_REQUIRE_PRIMARY', '1')
    monkeypatch.setenv('BIOSHIELD_PRIMARY_SUPABASE_URL', demo_db.PRIMARY_URL)
    monkeypatch.setenv('BIOSHIELD_PRIMARY_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_fixture')
    calls = []

    def read(request, timeout):
        calls.append(request.full_url)
        assert request.full_url.startswith(demo_db.PRIMARY_URL + '/rest/v1/')
        return Response([])

    monkeypatch.setattr(demo_db, 'urlopen', read)
    monkeypatch.setattr(verified_public_preview, 'urlopen', read)
    report = demo_db.fetch_public_demo()
    preview = verified_public_preview.fetch_verified_public_preview()
    assert report['database_ref'] == demo_db.PRIMARY_REF
    assert preview['requests'] == []
    assert preview['contactable_leads'] == 0
    assert len(calls) == 2


def test_preview_does_not_fall_back_to_old_database(monkeypatch):
    monkeypatch.setenv('BIOSHIELD_REQUIRE_PRIMARY', '1')
    monkeypatch.delenv('BIOSHIELD_PRIMARY_SUPABASE_URL', raising=False)
    monkeypatch.delenv('BIOSHIELD_PRIMARY_SUPABASE_PUBLISHABLE_KEY', raising=False)
    monkeypatch.setenv('BIOSHIELD_DEMO_SUPABASE_URL', demo_db.EXPECTED_URL)
    monkeypatch.setenv('BIOSHIELD_DEMO_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_fixture')
    with pytest.raises(verified_public_preview.PreviewUnavailable):
        verified_public_preview.fetch_verified_public_preview()
