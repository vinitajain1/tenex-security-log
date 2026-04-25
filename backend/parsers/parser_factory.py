"""Factory for choosing the correct parser for an uploaded file."""

from parsers.log_parser import LogParser


class ParserFactory:
    """Return parser instances based on file extension."""

    _parsers = {
        "log": LogParser,
    }

    @classmethod
    def get_parser(self, file_extension: str):
        try:
            parser_class = self._parsers[file_extension]
        except KeyError as error:
            raise ValueError("Invalid file type. Allowed file is: .log") from error

        return parser_class()
