"""Shared parser contract for uploaded log files."""

from abc import ABC, abstractmethod


class BaseParser(ABC):
    """Base class for parser implementations."""

    @abstractmethod
    def parse(self, file_content, filename=None):
        """Parse uploaded file content and return analysis-ready records."""
        raise NotImplementedError
    
