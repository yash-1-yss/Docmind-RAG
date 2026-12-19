package com.substring.docmind.config;

import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.Embedding;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.embedding.EmbeddingRequest;
import org.springframework.ai.embedding.EmbeddingResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Component
@Primary
@Profile("prod")
public class GeminiEmbeddingModel implements EmbeddingModel {

    private final RestClient restClient = RestClient.create();

    @Value("${GEMINI_API_KEY}")
    private String apiKey;

    @Value("${spring.ai.vectorstore.pgvector.dimensions:768}")
    private int dimensions;

    @Override
    public EmbeddingResponse call(EmbeddingRequest request) {
        List<String> texts = request.getInstructions();
        List<Embedding> embeddings = new ArrayList<>();

        for (int i = 0; i < texts.size(); i++) {
            embeddings.add(new Embedding(fetchEmbedding(texts.get(i)), i));
        }
        return new EmbeddingResponse(embeddings);
    }

    @Override
    public float[] embed(Document document) {
        return fetchEmbedding(document.getText());
    }

    @Override
    public int dimensions() {
        return dimensions;
    }

    @SuppressWarnings("unchecked")
    private float[] fetchEmbedding(String text) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=" + apiKey;

        Map<String, Object> body = Map.of(
                "model", "models/gemini-embedding-001",
                "content", Map.of("parts", List.of(Map.of("text", text))),
                "outputDimensionality", dimensions
        );

        Map<String, Object> response = restClient.post()
                .uri(url)
                .body(body)
                .retrieve()
                .body(Map.class);

        Map<String, Object> embeddingObj = (Map<String, Object>) response.get("embedding");
        List<Number> values = (List<Number>) embeddingObj.get("values");

        float[] result = new float[values.size()];
        for (int i = 0; i < values.size(); i++) {
            result[i] = values.get(i).floatValue();
        }
        return result;
    }
}