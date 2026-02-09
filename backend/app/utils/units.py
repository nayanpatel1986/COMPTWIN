def c_to_f(c: float) -> float:
    return (c * 9.0/5.0) + 32.0


def f_to_c(f: float) -> float:
    return (f - 32.0) * 5.0/9.0


def bar_to_psi(bar: float) -> float:
    return bar * 14.5037738


def psi_to_bar(psi: float) -> float:
    return psi / 14.5037738


def rpm_to_rad_s(rpm: float) -> float:
    import math
    return rpm * math.pi / 30.0


def rad_s_to_rpm(rad: float) -> float:
    import math
    return rad * 30.0 / math.pi
