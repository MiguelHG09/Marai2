from fastapi import FastAPI

app = FastAPI(title="Marai API")

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Marai API is running!"}