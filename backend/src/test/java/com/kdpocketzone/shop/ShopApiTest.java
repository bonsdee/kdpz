package com.kdpocketzone.shop;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1",
        "app.upload-dir=target/test-uploads"
})
@AutoConfigureMockMvc
class ShopApiTest {

    @Autowired
    MockMvc mvc;

    @Test
    void storefrontListsDemoProducts() throws Exception {
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(13))
                .andExpect(jsonPath("$[0].costPrice").doesNotExist());
    }

    @Test
    void adminNeedsLogin() throws Exception {
        mvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/dashboard").with(httpBasic("admin", "wrong"))).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/dashboard").with(httpBasic("admin", "changeme")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dailyRevenue.length()").value(7));
    }

    @Test
    void checkoutTakesStockAndRefusesOverselling() throws Exception {
        // Product 7 (Pikachu ex) starts with 3 in stock.
        String order = """
                {"customerName":"Test Buyer","email":"buyer@example.com","shippingAddress":"Somewhere",
                 "paymentMethod":"GCash","items":[{"productId":7,"quantity":2}]}""";
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(order))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_PAYMENT"))
                .andExpect(jsonPath("$.total").value(2700));

        mvc.perform(get("/api/products/7")).andExpect(jsonPath("$.stock").value(1));

        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(order))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Only 1 left of Pikachu ex — Ultra Rare"));
    }

    @Test
    void checkoutValidatesInput() throws Exception {
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerName\":\"\",\"email\":\"nope\",\"items\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.email").exists());
    }

    @Test
    void marketDataIsPublic() throws Exception {
        mvc.perform(get("/api/market/movers?range=30D")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].changePct").exists());
        mvc.perform(get("/api/market/indexes")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }
}
