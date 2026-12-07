package com.kdpocketzone.shop.market;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/market")
public class MarketController {

    private final MarketService service;

    public MarketController(MarketService service) {
        this.service = service;
    }

    /** range = 1D, 7D or 30D */
    @GetMapping("/movers")
    public List<MarketService.MoverDto> movers(@RequestParam(defaultValue = "7D") String range,
                                               @RequestParam(defaultValue = "6") int limit) {
        return service.movers(range, limit);
    }

    @GetMapping("/indexes")
    public List<MarketService.IndexDto> indexes() {
        return service.indexes();
    }
}
