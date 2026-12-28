FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY health_aggregator.py .
# run unprivileged; the app owns its folder so it can still write its own files
RUN useradd --system --create-home --uid 10001 app && chown -R app /app
USER app
EXPOSE 8010
CMD ["uvicorn", "health_aggregator:app", "--host", "0.0.0.0", "--port", "8010"]
