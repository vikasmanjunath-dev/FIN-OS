FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt* ./
RUN pip install --no-cache-dir fastapi uvicorn yfinance numpy pandas httpx
COPY . .
# run unprivileged; the app owns its folder so it can still write its own files
RUN useradd --system --create-home --uid 10001 app && chown -R app /app
USER app
EXPOSE 8003
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8003"]
