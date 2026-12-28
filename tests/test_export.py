"""
Unit tests for CSV and JSON import/export.
"""
import os
import tempfile
import pytest
from vocab.db import Database
from vocab.exporter import DataExporter


@pytest.fixture
def populated_db():
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as f:
        db_path = f.name
    db = Database(db_path)
    gid = db.create_group("Spanish A1", "Beginner Spanish", "green")
    db.add_word(
        group_id=gid,
        word="madrugada",
        definition="Early morning hours before dawn",
        pos="noun",
        example="Nos despertamos de madrugada."
    )
    db.add_word(
        group_id=gid,
        word="sobremesa",
        definition="Conversation around table after eating",
        pos="noun"
    )
    yield db
    if os.path.exists(db_path):
        try:
            os.remove(db_path)
        except Exception:
            pass


def test_csv_export_and_import(populated_db):
    with tempfile.NamedTemporaryFile(suffix=".csv", delete=False) as f:
        csv_path = f.name

    try:
        # Export
        count = DataExporter.export_to_csv(populated_db, csv_path)
        assert count == 2
        assert os.path.getsize(csv_path) > 0

        # Import into fresh DB
        with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as f2:
            new_db_path = f2.name
        new_db = Database(new_db_path)

        groups_added, words_added = DataExporter.import_from_csv(new_db, csv_path)
        assert groups_added == 1
        assert words_added == 2

        imported_words = new_db.get_words()
        assert len(imported_words) == 2
        terms = {w.word for w in imported_words}
        assert "madrugada" in terms
        assert "sobremesa" in terms

        if os.path.exists(new_db_path):
            try:
                os.remove(new_db_path)
            except Exception:
                pass
    finally:
        if os.path.exists(csv_path):
            os.remove(csv_path)


def test_json_export_and_import(populated_db):
    with tempfile.NamedTemporaryFile(suffix=".json", delete=False) as f:
        json_path = f.name

    try:
        # Export
        count = DataExporter.export_to_json(populated_db, json_path)
        assert count == 2
        assert os.path.getsize(json_path) > 0

        # Import into fresh DB
        with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as f2:
            new_db_path = f2.name
        new_db = Database(new_db_path)

        groups_added, words_added = DataExporter.import_from_json(new_db, json_path)
        assert groups_added == 1
        assert words_added == 2

        imported_words = new_db.get_words()
        assert len(imported_words) == 2

        if os.path.exists(new_db_path):
            try:
                os.remove(new_db_path)
            except Exception:
                pass
    finally:
        if os.path.exists(json_path):
            os.remove(json_path)


def test_csv_export_has_bom_and_neutralizes_formulas(tmp_path):
    db = Database(str(tmp_path / "src.db"))
    gid = db.create_group("Security", "Formula guard")
    db.add_word(gid, "=1+1", "@SUM(A1:A2)", example="-danger", mnemonic="+note")
    csv_path = tmp_path / "out.csv"
    DataExporter.export_to_csv(db, str(csv_path))
    raw = csv_path.read_bytes()
    assert raw.startswith(b"\xef\xbb\xbf")
    text = raw.decode("utf-8-sig")
    assert "'=1+1" in text
    assert "'@SUM(A1:A2)" in text
    assert "'-danger" in text
    assert "'+note" in text


def test_unified_csv_aliases_case_insensitive_and_blank_rows(tmp_path):
    db = Database(str(tmp_path / "dst.db"))
    csv_path = tmp_path / "mixed.csv"
    csv_path.write_text(
        "\ufeffGroup,Word,DEF,Part of Speech,Pronunciation,Sentence,Hint,Tag\r\n"
        "Mix,hello,你好,interj,/həˈloʊ/,Hello there!,Wave,greeting\r\n"
        "Mix,,missing,,,,,,\r\n"
        "\r\n",
        encoding="utf-8",
    )
    g_cnt, w_cnt = DataExporter.import_from_csv(db, str(csv_path))
    assert (g_cnt, w_cnt) == (1, 1)
    w = db.get_words(search="hello")[0]
    assert (w.definition, w.pos, w.phonetic, w.example, w.mnemonic, w.tags) == (
        "你好", "interj", "/həˈloʊ/", "Hello there!", "Wave", "greeting"
    )


def test_sqlite_backup_preserves_review_logs(tmp_path):
    db = Database(str(tmp_path / "live.db"))
    gid = db.create_group("Core", "Backup test")
    wid = db.add_word(gid, "resilient", "able to recover quickly")
    db.log_review(wid, grade=3, review_mode="flashcard", scheduled_days=1.0, thought_time_seconds=2.5)
    backup_path = tmp_path / "snapshot.db"
    DataExporter.export_sqlite_backup(db, str(backup_path))

    restored = Database(str(backup_path))
    assert restored.count_words() == 1
    assert len(restored.get_word_review_logs(wid)) == 1
