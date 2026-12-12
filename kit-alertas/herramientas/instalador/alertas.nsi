; Instalador de «Alertas Temáticas» para Windows.  © 2026 Cb21.IA
; Se construye con herramientas/instalador/construir.sh (makensis).
; - Instala en %LOCALAPPDATA%\AlertasTematicas (sin permisos de administrador).
; - Si ya estaba instalado, actualiza en la misma carpeta: no se pierde nada.
;   Ajustes, álbum, castigos, cumpleaños, sonidos, imágenes y la conexión con
;   Twitch viven dentro de OBS, no en estos archivos.
Unicode true
!ifndef VERSION
  !define VERSION "1.0.0.0"
!endif
!define NOMBRE "Alertas Temáticas · alertas de Twitch"
!define EMPRESA "Cb21.IA"
!define COPY "© 2026 Cb21.IA"
!define CLAVE "Software\AlertasTematicas"
!define DESINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\AlertasTematicas"

Name "${NOMBRE}"
OutFile "${SALIDA}"
InstallDir "$LOCALAPPDATA\AlertasTematicas"
InstallDirRegKey HKCU "${CLAVE}" "Carpeta"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${COPY}"

VIProductVersion "${VERSION}"
VIAddVersionKey /LANG=1034 "ProductName" "${NOMBRE}"
VIAddVersionKey /LANG=1034 "CompanyName" "${EMPRESA}"
VIAddVersionKey /LANG=1034 "LegalCopyright" "${COPY}"
VIAddVersionKey /LANG=1034 "FileDescription" "Instalador de las alertas «Alertas Temáticas» para OBS"
VIAddVersionKey /LANG=1034 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1034 "ProductVersion" "${VERSION}"

!include "MUI2.nsh"
!define MUI_ICON "icono.ico"
!define MUI_UNICON "icono.ico"
!define MUI_ABORTWARNING

Var YaInstalado

!define MUI_WELCOMEPAGE_TITLE "Alertas Temáticas · alertas de Twitch para OBS"
!define MUI_WELCOMEPAGE_TEXT "Este programa instala (o actualiza) los carteles «Alertas Temáticas» en tu ordenador.$\r$\n$\r$\nSi ya lo tenías instalado, se actualiza sin perder nada: tus ajustes, el álbum, los castigos, los cumpleaños, los sonidos, las imágenes y la conexión con Twitch se quedan como estaban.$\r$\n$\r$\nTambién instala el «Centro de mando»: un acceso directo en el escritorio para ver los rankings, el álbum y los ajustes aunque OBS esté cerrado.$\r$\n$\r$\nPulsa «Siguiente» para continuar.$\r$\n$\r$\n${COPY}"
!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_CUSTOMFUNCTION_PRE SaltarCarpetaSiActualiza
!define MUI_DIRECTORYPAGE_TEXT_TOP "Carpeta donde se guardan los carteles. Si no sabes qué poner, déjala como está.$\r$\nSi ya los tenías instalados en otra carpeta (con el ZIP), elige esa misma carpeta."
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "¡Listo!"
!define MUI_FINISHPAGE_TEXT "Los carteles ya están en tu ordenador.$\r$\n$\r$\nSi es la primera vez, deja marcada la casilla para abrir el asistente: te guía paso a paso para conectarlo con Twitch y ponerlo en OBS.$\r$\n$\r$\nSi era una actualización, en OBS haz clic derecho en la fuente «Alertas Temáticas» → Propiedades → «Actualizar la caché de la página actual».$\r$\n$\r$\n${COPY}"
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Abrir el asistente de instalación"
!define MUI_FINISHPAGE_RUN_FUNCTION AbrirAsistente
!define MUI_PAGE_CUSTOMFUNCTION_SHOW MarcarAsistente
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

Function .onInit
  StrCpy $YaInstalado "0"
  ReadRegStr $0 HKCU "${CLAVE}" "Carpeta"
  StrCmp $0 "" fin
  IfFileExists "$0\js\temas.js" 0 fin
  StrCpy $YaInstalado "1"
  StrCpy $INSTDIR $0
  fin:
FunctionEnd

Function SaltarCarpetaSiActualiza
  StrCmp $YaInstalado "1" 0 +2
  Abort
FunctionEnd

Function MarcarAsistente
  ; En una actualización no hace falta volver a pasar por el asistente.
  StrCmp $YaInstalado "1" 0 +2
  SendMessage $mui.FinishPage.Run ${BM_SETCHECK} ${BST_UNCHECKED} 0
FunctionEnd

Function AbrirAsistente
  ExecShell "open" "$INSTDIR\INSTALAR-WINDOWS.bat"
FunctionEnd

Section "Alertas Temáticas"
  SetOutPath "$INSTDIR"
  ; Copia (o sustituye) los archivos del programa. Nunca borra nada tuyo.
  File /r /x "instalador" /x "actualizacion.txt" /x "*_test.js" "..\..\*.*"
  ; Los ajustes del actualizador solo se crean la primera vez.
  SetOverwrite off
  File "/oname=herramientas\actualizacion.txt" "..\actualizacion.txt"
  SetOverwrite on
  File "/oname=herramientas\icono.ico" "icono.ico"

  CreateDirectory "$SMPROGRAMS\Alertas Temáticas"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - asistente.lnk" "$INSTDIR\INSTALAR-WINDOWS.bat" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - carpeta.lnk" "$INSTDIR" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - actualizar con un ZIP.lnk" "$INSTDIR\ACTUALIZAR-WINDOWS.bat" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Desinstalar Alertas Temáticas.lnk" "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$DESKTOP\Alertas Temáticas.lnk" "$INSTDIR\INSTALAR-WINDOWS.bat" "" "$INSTDIR\herramientas\icono.ico"

  ; Centro de mando: rankings, álbum, ajustes y guía fuera de OBS.
  ; Arranca solo con Windows (sin ventana) y guarda una copia de los datos.
  CreateShortcut "$DESKTOP\Alertas Temáticas - Centro de mando.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\herramientas\centro.vbs" abrir' "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - Centro de mando.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\herramientas\centro.vbs" abrir' "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - Guía.lnk" "$INSTDIR\guia.html" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - Guía para imprimir (PDF).lnk" "$INSTDIR\Guia-Alertas-Tematicas.pdf"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - Hoja para mods.lnk" "$INSTDIR\hoja-mods.html" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - Modo ensayo.lnk" "$INSTDIR\ensayo.html" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Alertas Temáticas\Alertas Temáticas - Iconos de Stream Deck.lnk" "$INSTDIR\streamdeck" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMSTARTUP\Alertas Temáticas - Centro de mando.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\herramientas\centro.vbs"' "$INSTDIR\herramientas\icono.ico"
  ; Lo pone en marcha ya, sin esperar a reiniciar.
  Exec '"$SYSDIR\wscript.exe" "$INSTDIR\herramientas\centro.vbs"'

  WriteRegStr HKCU "${CLAVE}" "Carpeta" "$INSTDIR"
  WriteRegStr HKCU "${CLAVE}" "Version" "${VERSION}"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "${DESINST}" "DisplayName" "${NOMBRE}"
  WriteRegStr HKCU "${DESINST}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${DESINST}" "Publisher" "${EMPRESA}"
  WriteRegStr HKCU "${DESINST}" "DisplayIcon" "$INSTDIR\herramientas\icono.ico"
  WriteRegStr HKCU "${DESINST}" "UninstallString" "$\"$INSTDIR\Desinstalar.exe$\""
  WriteRegDWORD HKCU "${DESINST}" "NoModify" 1
  WriteRegDWORD HKCU "${DESINST}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Alertas Temáticas.lnk"
  Delete "$DESKTOP\Alertas Temáticas - Centro de mando.lnk"
  Delete "$SMSTARTUP\Alertas Temáticas - Centro de mando.lnk"
  ; Los datos guardados (%APPDATA%\AlertasTematicas) se conservan a propósito.
  RMDir /r "$SMPROGRAMS\Alertas Temáticas"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${CLAVE}"
  DeleteRegKey HKCU "${DESINST}"
SectionEnd
