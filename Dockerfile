FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /TodoApp
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -B dependency:go-offline

COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B  package -DskipTests

FROM eclipse-temurin:21-jre-alpine AS runner
RUN addgroup -S app && adduser -S app -G app
LABEL authors="chandnibhatia"
COPY --from=build --chown=app:app /TodoApp/target/*.jar todoapp.jar
USER app

ENTRYPOINT ["java","-jar","todoapp.jar"]