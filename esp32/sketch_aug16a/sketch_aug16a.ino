#include <OneWire.h>
#include <DallasTemperature.h>
#include "DHT.h"

// ==== KY-001 (DS18B20) Temperature ====
#define ONE_WIRE_BUS 15
OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature ds18b20(&oneWire);

// ==== MQ-135 (Gas) ====
#define MQ135_GPIO 1

// ==== KY-015 (DHT11) Humidity ====
#define DHTPIN 16
#define DHTTYPE DHT11
DHT dht(DHTPIN, DHTTYPE);

// ==== LED ====
#define LED_GREEN  10
#define LED_YELLOW 11
#define LED_RED    12

void setup() {
  Serial.begin(115200);
  ds18b20.begin();
  dht.begin();

  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_YELLOW, OUTPUT);
  pinMode(LED_RED, OUTPUT);

  // เริ่มต้นปิดไฟทั้งหมด
  digitalWrite(LED_GREEN, LOW);
  digitalWrite(LED_YELLOW, LOW);
  digitalWrite(LED_RED, LOW);

  Serial.println("ESP32 ready for commands: Temperature / Gas / Humidity / All / LED GREEN / LED YELLOW / LED RED / LED OFF");
}

void loop() {
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();

    // --- Temperature ---
    if (command.equalsIgnoreCase("Temperature")) {
      ds18b20.requestTemperatures();
      float tempC = ds18b20.getTempCByIndex(0);
      if (tempC == DEVICE_DISCONNECTED_C) {
        Serial.println("{\"temp\":null}");
      } else {
        Serial.print("{\"temp\":");
        Serial.print(tempC, 2);
        Serial.println("}");
      }
    }

    // --- Gas ---
    else if (command.equalsIgnoreCase("Gas")) {
      int gasValue = analogRead(MQ135_GPIO);
      Serial.print("{\"gas\":");
      Serial.print(gasValue);
      Serial.println("}");
    }

    // --- Humidity ---
    else if (command.equalsIgnoreCase("Humidity")) {
      float humidity = dht.readHumidity();
      if (isnan(humidity)) {
        Serial.println("{\"humidity\":null}");
      } else {
        Serial.print("{\"humidity\":");
        Serial.print(humidity, 1);
        Serial.println("}");
      }
    }

    // --- All sensors ---
    else if (command.equalsIgnoreCase("All")) {
      ds18b20.requestTemperatures();
      float tempC = ds18b20.getTempCByIndex(0);
      int gasValue = analogRead(MQ135_GPIO);
      float humidity = dht.readHumidity();

      Serial.print("{\"temp\":");
      if (tempC == DEVICE_DISCONNECTED_C) Serial.print("null"); else Serial.print(tempC, 2);

      Serial.print(",\"gas\":");
      Serial.print(gasValue);

      Serial.print(",\"humidity\":");
      if (isnan(humidity)) Serial.print("null"); else Serial.print(humidity, 1);

      Serial.println("}");
    }

    // --- LED Controls ---
    else if (command.equalsIgnoreCase("LED GREEN")) {
      digitalWrite(LED_GREEN, HIGH);
      digitalWrite(LED_YELLOW, LOW);
      digitalWrite(LED_RED, LOW);
      Serial.println("{\"led\":\"green\"}");
    }

    else if (command.equalsIgnoreCase("LED YELLOW")) {
      digitalWrite(LED_GREEN, LOW);
      digitalWrite(LED_YELLOW, HIGH);
      digitalWrite(LED_RED, LOW);
      Serial.println("{\"led\":\"yellow\"}");
    }

    else if (command.equalsIgnoreCase("LED RED")) {
      digitalWrite(LED_GREEN, LOW);
      digitalWrite(LED_YELLOW, LOW);
      digitalWrite(LED_RED, HIGH);
      Serial.println("{\"led\":\"red\"}");
    }

    else if (command.equalsIgnoreCase("LED OFF")) {
      digitalWrite(LED_GREEN, LOW);
      digitalWrite(LED_YELLOW, LOW);
      digitalWrite(LED_RED, LOW);
      Serial.println("{\"led\":\"off\"}");
    }

    // --- Unknown ---
    else {
      Serial.println("{\"error\":\"unknown command\"}");
    }
  }
}
