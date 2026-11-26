package com.rtb;

import com.rtb.controller.ConsumerAdminController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.kafka.config.KafkaListenerEndpointRegistry;
import org.springframework.kafka.listener.MessageListenerContainer;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ConsumerAdminController.class,
        properties = "spring.kafka.bootstrap-servers=127.0.0.1:9092")
class ConsumerAdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private KafkaListenerEndpointRegistry registry;

    @MockBean
    private MessageListenerContainer container;

    @Test
    void consumerStatus_returnsRegistryState() throws Exception {
        when(registry.getAllListenerContainers()).thenReturn(List.of(container));
        when(container.isRunning()).thenReturn(true);
        when(container.isPauseRequested()).thenReturn(true);

        mockMvc.perform(get("/admin/consumer/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.running").value(true))
                .andExpect(jsonPath("$.data.paused").value(true))
                .andExpect(jsonPath("$.data.listenerCount").value(1));
    }
}
