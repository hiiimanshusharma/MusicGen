# Run the FastAPI Backend using the virtual environment directly
cd "$PSScriptRoot\backend"
.\venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
