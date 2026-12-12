from sqlalchemy import text


def main():
    try:
        from backend.database import engine

        with engine.connect() as connection:
            if connection.dialect.name != "postgresql" or connection.scalar(
                text("SELECT current_database()")
            ) != "stocksense":
                print("Connection failed. Expected the stocksense PostgreSQL database.")
                return 1
    except Exception:
        print("Connection failed. Check DATABASE_URL in backend/.env and PostgreSQL availability.")
        return 1

    print("Connected successfully to PostgreSQL database stocksense.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
