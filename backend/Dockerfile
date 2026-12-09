# Builds and runs the KD Pocket Zone API. Used by Render (see render.yaml at the repo root).

# --- Build stage: compile the jar with Maven ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q -DskipTests package

# --- Run stage: just Java and the jar ---
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/kd-pocket-zone-api-0.1.0.jar app.jar

# Keep memory use low enough for Render's 512 MB free instance.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=65 -XX:+UseSerialGC -Xss512k -XX:TieredStopAtLevel=1"

# Render tells the app which port to use through $PORT (application.yml reads it).
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
