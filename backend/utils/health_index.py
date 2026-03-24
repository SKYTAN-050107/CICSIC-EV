def score_to_tier(score: float) -> str:
    if score < 25:
        return "Low"
    if score < 50:
        return "Medium"
    if score < 75:
        return "High"
    return "Reject"


def clamp(value: float, lower: float, upper: float) -> float:
    return max(lower, min(upper, value))
