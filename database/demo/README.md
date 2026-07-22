# Aegis OS Fraud Simulation Engine & Demo Generator

This folder contains utilities to generate seed data and replay banking fraud intervention scenarios.

## 1. Database Seeding

To run the offline data generator populating cases, transactions, and user nodes:

```bash
python3 database/demo/seed_demo.py
```

## 2. Replaying Scenarios

To replay the step-by-step citizen-report-to-bank-lock simulation scenario:

```bash
python3 database/demo/run_scenario.py
```
