@echo off
setlocal
REM The python wrapper sends: -f <sb_file> /bin/bash -c "command"
REM %1 = -f
REM %2 = sb_file
REM %3 = /bin/bash
REM %4 = -c
REM %5 = "command"
REM We want to just execute what is inside %5.

set CMD=%~5
powershell -Command "%CMD%"
