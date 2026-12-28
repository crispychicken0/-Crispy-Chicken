AZCALL - folder layout

Keep all files together in one folder, for example C:\azcall\

  azcall\
    azcall.exe
    *.dll                  (all DLL files, next to the exe)
    favicon.ico
    check_and_start.bat    (double-click: checks the files, then starts the app)
    data\                  <-- NOT INCLUDED, copy it from the original app
      app.so
      icudtl.dat
      flutter_assets\

The app cannot start without the data folder.
Get it from a computer where azcall works, or ask the supplier for the
complete Release folder or installer. Take exe, DLLs and data from the SAME copy.
