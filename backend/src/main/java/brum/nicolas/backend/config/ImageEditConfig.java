package brum.nicolas.backend.config;

import io.github.nicolasbrum.config.OpenAiImageEditConfiguration;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@Configuration
@Import(OpenAiImageEditConfiguration.class)
public class ImageEditConfig {
}
