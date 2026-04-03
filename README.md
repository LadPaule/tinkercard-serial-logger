# Tinkercad Serial Logger → CSV Exporter

A lightweight browser extension that captures **Tinkercad Serial Monitor logs** and exports them as a **CSV file** for analysis.

This tool was created to support **IoT simulations in Tinkercad**, allowing developers, students, and researchers to easily collect simulation data and analyze it later using tools such as **Excel, Python, Pandas, Power BI, or Jupyter Notebooks**.

---

## Overview

When working with **IoT simulations in Tinkercad**, sensor readings are typically displayed in the **Serial Monitor**. However, Tinkercad does not provide a built-in way to export these logs for further analysis.

This extension solves that problem by:

- Capturing serial output directly from the **Tinkercad Serial Monitor**
- Storing the captured logs locally in the browser
- Allowing users to **export the logs as a CSV file**
- Enabling data analysis workflows for **IoT experiments and simulations**

---

## 🚀 Key Features

- 📡 **Real-time Serial Log Capture** from Tinkercad simulations  
- 💾 **Automatic Data Storage** while the simulation is running  
- 📊 **CSV Export** for easy analysis  
- 🧪 Ideal for **IoT experiments and sensor simulations**  
- 📉 Works with tools like **Python, Excel, Power BI, and R**  
- ⚡ Simple and lightweight browser extension

---

## 🧠 Use Case

This extension is particularly useful when working on **IoT data collection simulations** in Tinkercad.

Example workflow:

1. Run an IoT simulation in Tinkercad.
2. Sensors send readings to the **Serial Monitor**.
3. The extension captures the logs in real time.
4. Export the logs as a **CSV file**.
5. Analyze the data using **data science tools**.

Example applications:

- Temperature monitoring simulations  
- Environmental sensor experiments  
- IoT device prototyping  
- Data analysis exercises  
- Academic research projects  

---

## 📂 Example Output (CSV)

```csv
timestamp,temperature
2026-03-27 10:00:01,5.3
2026-03-27 10:00:05,5.4
2026-03-27 10:00:10,5.2
2026-03-27 10:00:15,5.1