"""Standalone local application for Member 3."""

from fastapi import FastAPI

from .router import router

app = FastAPI(title="MELANGE Threat Simulation", version="1.0.0",
              description="Fictional simulations only. No database or operational actions.")
app.include_router(router)
