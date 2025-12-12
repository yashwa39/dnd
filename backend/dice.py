"""
Dice rolling utilities
"""
import random


def roll_d20() -> int:
    """Roll a d20 (1-20)"""
    return random.randint(1, 20)


def roll_dice(sides: int) -> int:
    """Roll a dice with specified number of sides"""
    return random.randint(1, sides)


def roll_advantage() -> tuple[int, int]:
    """Roll with advantage (roll 2d20, return both)"""
    roll1 = roll_d20()
    roll2 = roll_d20()
    return (roll1, roll2)


def roll_disadvantage() -> tuple[int, int]:
    """Roll with disadvantage (roll 2d20, return both)"""
    roll1 = roll_d20()
    roll2 = roll_d20()
    return (roll1, roll2)

