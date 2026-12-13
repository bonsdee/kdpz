package com.kdpocketzone.shop;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Each test starts from an empty shop and rolls back its own changes. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1",
        "app.upload-dir=target/test-uploads"
})
@AutoConfigureMockMvc
@Transactional
class ShopApiTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper json;

    /** Adds a product through the admin API and returns its id. */
    private long addProduct(String name, String type, int price, int stock, Integer marketPrice) throws Exception {
        String body = """
                {"name":"%s","type":"%s","price":%d,"stock":%d,"marketPrice":%s,"costPrice":%d}"""
                .formatted(name, type, price, stock, marketPrice == null ? "null" : marketPrice, price / 2);
        String res = mvc.perform(post("/api/admin/products").with(httpBasic("admin", "changeme"))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        JsonNode node = json.readTree(res);
        return node.get("id").asLong();
    }

    @Test
    void shopStartsEmpty() throws Exception {
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/api/admin/dashboard").with(httpBasic("admin", "changeme")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orders").value(0))
                .andExpect(jsonPath("$.recentOrders.length()").value(0));
    }

    @Test
    void addedProductsShowInShopWithoutCostPrice() throws Exception {
        addProduct("Surging Sparks Booster Pack", "PACK", 280, 10, 270);
        mvc.perform(get("/api/products"))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Surging Sparks Booster Pack"))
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
        long id = addProduct("Pikachu ex — Ultra Rare", "SINGLE", 1350, 3, 1180);
        String order = """
                {"customerName":"Test Buyer","email":"buyer@example.com","shippingAddress":"Somewhere",
                 "paymentMethod":"GCash","items":[{"productId":%d,"quantity":2}]}""".formatted(id);
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(order))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING_PAYMENT"))
                .andExpect(jsonPath("$.orderNumber").value(org.hamcrest.Matchers.startsWith("KDPZ-")))
                .andExpect(jsonPath("$.total").value(2700));

        mvc.perform(get("/api/products/" + id)).andExpect(jsonPath("$.stock").value(1));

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
    void marketDataIsPublicAndEmptyWithoutHistory() throws Exception {
        addProduct("Mew ex — SIR", "SINGLE", 9200, 1, 10100);
        mvc.perform(get("/api/market/movers?range=30D")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0)); // only today's price recorded, so nothing has moved yet
        mvc.perform(get("/api/market/indexes")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].value").value(10100));
    }
}
