package com.kdpocketzone.shop.dashboard;

import com.kdpocketzone.shop.order.OrderDtos.OrderDto;
import com.kdpocketzone.shop.product.ProductDto;
import com.kdpocketzone.shop.product.RepriceSuggestion;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DashboardSummary(
        int days,
        BigDecimal revenue,
        BigDecimal revenueChangePct,
        long orders,
        long ordersChange,
        long unitsSold,
        BigDecimal avgOrderValue,
        BigDecimal marginPct,
        BigDecimal inventoryValue,
        BigDecimal inventoryMarketValue,
        long toPack,
        long awaitingPayment,
        List<DayRevenue> dailyRevenue,
        List<TopSeller> topSellers,
        List<OrderDto> recentOrders,
        List<ProductDto> lowStock,
        List<RepriceSuggestion> repriceSuggestions,
        int repriceCount
) {
    public record DayRevenue(LocalDate date, BigDecimal revenue, long orders) {}

    public record TopSeller(String productName, long units, BigDecimal revenue) {}
}
