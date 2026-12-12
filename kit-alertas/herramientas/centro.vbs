' Arranca el Centro de mando de «Alertas Temáticas» sin abrir ninguna ventana negra.
' Uso: centro.vbs            (solo arranca, para el inicio de Windows)
'      centro.vbs abrir      (arranca y abre el Centro de mando en el navegador)
' (c) 2026 Cb21.IA
Set fso = CreateObject("Scripting.FileSystemObject")
carpeta = fso.GetParentFolderName(WScript.ScriptFullName)
extra = ""
If WScript.Arguments.Count > 0 Then
  If LCase(WScript.Arguments(0)) = "abrir" Then extra = " -Abrir"
End If
Set sh = CreateObject("WScript.Shell")
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & carpeta & "\centro.ps1""" & extra, 0, False
