# Build: docker build -t saxofon-api .   Run: docker run -p 8080:8080 --env-file .env saxofon-api
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/Saxofon.Api/Saxofon.Api.csproj src/Saxofon.Api/
RUN dotnet restore src/Saxofon.Api/Saxofon.Api.csproj
COPY src/ src/
RUN dotnet publish src/Saxofon.Api/Saxofon.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
USER $APP_UID
ENTRYPOINT ["dotnet", "Saxofon.Api.dll"]
