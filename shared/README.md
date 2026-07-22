# Shared Cross-Cutting Libraries

This directory hosts shared modules utilized across multiple microservices:
* `shared/go/crypto/`: SHA-256 evidence hashing and HSM signature validations.
* `shared/go/database/`: Shared PostgreSQL GORM/SQLBoiler drivers.
* `shared/go/telemetry/`: Shared Prometheus metric wrappers.
* `shared/python/model-helpers/`: Triton Client utility wrappers.
* `shared/python/protocols/`: MACP protobuf contract schemas.
