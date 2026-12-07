package com.kdpocketzone.shop.common;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class Money {
    private Money() {}

    public static BigDecimal nz(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }

    /** Rounds to a "shelf price": nearest ₱10 under ₱1,000, nearest ₱50 above. */
    public static BigDecimal shelfPrice(BigDecimal value) {
        BigDecimal step = value.compareTo(BigDecimal.valueOf(1000)) >= 0 ? BigDecimal.valueOf(50) : BigDecimal.TEN;
        return value.divide(step, 0, RoundingMode.HALF_UP).multiply(step).setScale(2, RoundingMode.HALF_UP);
    }

    /** (now - before) / before as a percentage with one decimal; null when it can't be computed. */
    public static BigDecimal pctChange(BigDecimal now, BigDecimal before) {
        if (now == null || before == null || before.signum() == 0) return null;
        return now.subtract(before).multiply(BigDecimal.valueOf(100)).divide(before, 1, RoundingMode.HALF_UP);
    }
}
