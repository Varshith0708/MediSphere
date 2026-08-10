$root = "C:\Users\srusr\OneDrive\Desktop\MediSphere\Microservices"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "     Starting MediSphere Services" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Eureka Server
Write-Host "`n[1/9] Starting EurekaServer..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\EurekaServer'; .\mvnw.cmd spring-boot:run"

Write-Host "Waiting 15 seconds for Eureka..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Gateway
Write-Host "[2/9] Starting Gateway-Service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\Gateway-Service'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 5

# Patient Service
Write-Host "[3/9] Starting Patient-Service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\Patient-Service'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 5

# Vitals Service
Write-Host "[4/9] Starting Vitals-Service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\Vitals-Service'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 5

# Health Twin
Write-Host "[5/9] Starting HealthTwin-Service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\HealthTwin-Service'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 5

# AI Prediction
Write-Host "[6/9] Starting ai-prediction-service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\ai-prediction-service'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 5

# Explainability
Write-Host "[7/9] Starting explainability-service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\explainability-service'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 5

# Consent
Write-Host "[8/9] Starting Consent-Service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\Consent-Service'; .\mvnw.cmd spring-boot:run"

Start-Sleep -Seconds 5

# Model Service
Write-Host "[9/9] Starting model-service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\model-service'; .\mvnw.cmd spring-boot:run"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "All 9 Spring Boot services launched." -ForegroundColor Cyan
Write-Host "Check each service window for startup status." -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan