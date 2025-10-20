from enum import Enum

class FundingStageType(Enum):
    pre_seed = "pre-seed"
    seed = "seed"
    series_a = "series A"
    series_b = "series B"
    series_c_plus = "series C+"
    ipo = "IPO"
    other = "other" 