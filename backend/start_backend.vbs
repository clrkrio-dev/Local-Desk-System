' Starts the Local Desk watchdog detached, with no console window.
Option Explicit
Dim shell, folder, command

folder = "C:\Users\johnc\Documents\Local Desk System For Ipad\backend"
Set shell = CreateObject("WScript.Shell")
shell.CurrentDirectory = folder
command = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & folder & "\start_backend.ps1"""
shell.Run command, 0, False
