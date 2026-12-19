from datetime import date, datetime, timedelta, timezone

import pytest

from apps.api.routine import activity_today, effective_streak, routine_date

TODAY = date(2026, 11, 20)


def day(offset):
    return TODAY + timedelta(days=offset)


@pytest.mark.parametrize('last,stored,expected_day,expected_streak', [
    (None, 0, TODAY, 0),
    (day(-2), 3, TODAY, 0),
    (day(-1), 1, TODAY, 1),
    (day(-1), 4, TODAY, 4),
    (TODAY, 1, day(1), 1),
    (TODAY, 7, day(1), 7),
    (day(1), 2, day(2), 2),
    (day(6), 7, day(7), 7),
    (day(7), 8, day(8), 8),
])
def test_account_clock_and_streak(last, stored, expected_day, expected_streak):
    current = routine_date(last, TODAY)
    assert current == expected_day
    assert effective_streak(last, stored, current) == expected_streak


def test_activity_today():
    assert activity_today(datetime(2026, 11, 20, 16, 59, 59, tzinfo=timezone.utc)) == date(2026, 11, 20)
    assert activity_today(datetime(2026, 11, 20, 17, 0, 0, tzinfo=timezone.utc)) == date(2026, 11, 21)
    with pytest.raises(ValueError):
        activity_today(datetime(2026, 11, 20, 12, 0, 0))
