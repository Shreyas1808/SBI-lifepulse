# Use official lightweight Python image
FROM python:3.11-slim

# Set workspace directory
WORKDIR /workspace

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Copy and install python dependencies
COPY requirements.txt /workspace/
RUN pip install --no-cache-dir -r requirements.txt

# Copy all backend source code
COPY . /workspace/backend/

# Expose port 8000 for FastAPI
EXPOSE 8000

# Run uvicorn server from workspace root so package resolutions work
CMD ["uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", "8000"]
