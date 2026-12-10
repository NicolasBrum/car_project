# syntax=docker/dockerfile:1

# ---- build ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

COPY libs/ libs/
COPY pom.xml .
COPY src/ src/

# a lib ai-image-edit ainda nao esta publicada em nenhum repositorio maven:
# instala o jar de libs/ no repositorio local do build antes de empacotar
RUN --mount=type=cache,target=/root/.m2 \
    mvn -B -q install:install-file \
        -Dfile=libs/ai-image-edit-0.1.0-SNAPSHOT.jar \
        -DpomFile=libs/ai-image-edit-0.1.0-SNAPSHOT.pom \
 && mvn -B -q -DskipTests package

# ---- runtime ----
FROM eclipse-temurin:21-jre
WORKDIR /app

RUN useradd --system --uid 1001 app
USER app

COPY --from=build /app/target/backend-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
