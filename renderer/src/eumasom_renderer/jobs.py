"""The render job written by the pipeline, validated before any work starts."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator

SLUG_PATTERN = re.compile(r"^[a-z0-9-]{3,64}$")
RAW_KEY_PATTERN = re.compile(r"^raw/[a-z0-9-]+/[0-9]+\.(jpg|webp)$")


class Business(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    city: str = Field(min_length=1, max_length=60)
    state: str = Field(min_length=1, max_length=40)
    rating: float | None = None
    reviewCount: int = Field(ge=0)  # noqa: N815 (mirrors the shared JSON schema)
    instagramHandle: str | None = None  # noqa: N815
    whatsapp: str | None = Field(default=None, pattern=r"^\d{8,15}$")
    whatsappGroup: str | None = Field(  # noqa: N815
        default=None, pattern=r"^https://chat\.whatsapp\.com/[A-Za-z0-9]{15,40}$"
    )
    address: str | None = Field(default=None, min_length=1, max_length=140)


class Draft(BaseModel, extra="allow"):
    version: Literal[1]
    slug: str
    niche: Literal["hair", "beauty", "boutique", "food", "shortlet", "event_centre"]
    template: Literal[
        "haven",
        "venue",
        "classic",
        "gala",
        "coast",
        "folio",
        "atlas",
        "regent",
        "nest",
        "shop",
        "glam",
        "glow",
        "bite",
        "feast",
        "crown",
        "silk",
        "blush",
        "savor",
        "velvet",
        "bare",
        "blossom",
        "amber",
        "luna",
        "fern",
        "pearl",
        "nova",
        "chic",
        "stack",
        "zest",
        "platter",
        "ember",
        "noir",
    ]
    business: Business
    sourcePhotos: list[str] = Field(min_length=1, max_length=24)  # noqa: N815
    photoKinds: list[str] | None = None  # noqa: N815
    photoText: list[bool] | None = None  # noqa: N815

    @field_validator("slug")
    @classmethod
    def check_slug(cls, value: str) -> str:
        if not SLUG_PATTERN.match(value):
            raise ValueError("invalid slug")
        return value

    @field_validator("sourcePhotos")
    @classmethod
    def check_photos(cls, value: list[str]) -> list[str]:
        if not all(RAW_KEY_PATTERN.match(key) for key in value):
            raise ValueError("invalid photo key")
        return value


SHOP_NICHES = ("hair", "beauty", "boutique", "food")


class RenderJob(BaseModel):
    slug: str
    draft: Draft
    queuedAt: str  # noqa: N815
