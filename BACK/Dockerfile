FROM maven:3.9.6-amazoncorretto-17-al2023 as stage1
WORKDIR /app

COPY pom.xml .
COPY ./src ./src
RUN mvn clean install -Dmaven.test.skip=true

FROM openjdk:26-ea-trixie AS build
ARG JAR_FILE=target/*.jar
COPY --from=stage1 /app/target/projapi-0.0.1-SNAPSHOT.jar springapi.jar
ENTRYPOINT [ "java", "-jar", "/springapi.jar", "--spring.profiles.active=local" ]