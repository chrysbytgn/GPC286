; Instalador de «Se busca» para Windows.  © 2026 Cb21.IA
; Se construye con herramientas/instalador/construir.sh (makensis).
; - Instala en %LOCALAPPDATA%\SeBusca (sin permisos de administrador).
; - Si ya estaba instalado, actualiza en la misma carpeta: no se pierde nada.
;   Ajustes, álbum, castigos, cumpleaños, sonidos, imágenes y la conexión con
;   Twitch viven dentro de OBS, no en estos archivos.
Unicode true
!ifndef VERSION
  !define VERSION "1.0.0.0"
!endif
!define NOMBRE "Se busca · alertas de Twitch"
!define EMPRESA "Cb21.IA"
!define COPY "© 2026 Cb21.IA"
!define CLAVE "Software\SeBusca"
!define DESINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\SeBusca"

Name "${NOMBRE}"
OutFile "${SALIDA}"
InstallDir "$LOCALAPPDATA\SeBusca"
InstallDirRegKey HKCU "${CLAVE}" "Carpeta"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${COPY}"

VIProductVersion "${VERSION}"
VIAddVersionKey /LANG=1034 "ProductName" "${NOMBRE}"
VIAddVersionKey /LANG=1034 "CompanyName" "${EMPRESA}"
VIAddVersionKey /LANG=1034 "LegalCopyright" "${COPY}"
VIAddVersionKey /LANG=1034 "FileDescription" "Instalador de las alertas «Se busca» para OBS"
VIAddVersionKey /LANG=1034 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1034 "ProductVersion" "${VERSION}"

!include "MUI2.nsh"
!define MUI_ICON "icono.ico"
!define MUI_UNICON "icono.ico"
!define MUI_ABORTWARNING

Var YaInstalado

!define MUI_WELCOMEPAGE_TITLE "Se busca · alertas de Twitch para OBS"
!define MUI_WELCOMEPAGE_TEXT "Este programa instala (o actualiza) los carteles «Se busca» en tu ordenador.$\r$\n$\r$\nSi ya lo tenías instalado, se actualiza sin perder nada: tus ajustes, el álbum, los castigos, los cumpleaños, los sonidos, las imágenes y la conexión con Twitch se quedan como estaban.$\r$\n$\r$\nTambién instala el «Centro de mando»: un acceso directo en el escritorio para ver los rankings, el álbum y los ajustes aunque OBS esté cerrado.$\r$\n$\r$\nPulsa «Siguiente» para continuar.$\r$\n$\r$\n${COPY}"
!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_CUSTOMFUNCTION_PRE SaltarCarpetaSiActualiza
!define MUI_DIRECTORYPAGE_TEXT_TOP "Carpeta donde se guardan los carteles. Si no sabes qué poner, déjala como está.$\r$\nSi ya los tenías instalados en otra carpeta (con el ZIP), elige esa misma carpeta."
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "¡Listo!"
!define MUI_FINISHPAGE_TEXT "Los carteles ya están en tu ordenador.$\r$\n$\r$\nSi es la primera vez, deja marcada la casilla para abrir el asistente: te guía paso a paso para conectarlo con Twitch y ponerlo en OBS.$\r$\n$\r$\nSi era una actualización, en OBS haz clic derecho en la fuente «Se busca» → Propiedades → «Actualizar la caché de la página actual».$\r$\n$\r$\n${COPY}"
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
  IfFileExists "$0\js\recompensa.js" 0 fin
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

Section "Se busca"
  SetOutPath "$INSTDIR"
  ; Copia (o sustituye) los archivos del programa. Nunca borra nada tuyo.
  Delete "$INSTDIR\Guia-Se-busca.pdf" ; nombre antiguo (ahora lleva la versión)
  File /r /x "instalador" /x "actualizacion.txt" /x "*_test.js" "..\..\*.*"
  ; Los ajustes del actualizador solo se crean la primera vez.
  SetOverwrite off
  File "/oname=herramientas\actualizacion.txt" "..\actualizacion.txt"
  SetOverwrite on
  File "/oname=herramientas\icono.ico" "icono.ico"

  CreateDirectory "$SMPROGRAMS\Se busca"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - asistente.lnk" "$INSTDIR\INSTALAR-WINDOWS.bat" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - carpeta.lnk" "$INSTDIR" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - actualizar con un ZIP.lnk" "$INSTDIR\ACTUALIZAR-WINDOWS.bat" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Se busca\Desinstalar Se busca.lnk" "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$DESKTOP\Se busca.lnk" "$INSTDIR\INSTALAR-WINDOWS.bat" "" "$INSTDIR\herramientas\icono.ico"

  ; Centro de mando: rankings, álbum, ajustes y guía fuera de OBS.
  ; Arranca solo con Windows (sin ventana) y guarda una copia de los datos.
  CreateShortcut "$DESKTOP\Se busca - Centro de mando.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\herramientas\centro.vbs" abrir' "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - Centro de mando.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\herramientas\centro.vbs" abrir' "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - Guía.lnk" "$INSTDIR\guia.html" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - Guía para imprimir (PDF).lnk" "$INSTDIR\Guia-Se-busca-v1.1.pdf"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - Hoja rápida para mods (PDF).lnk" "$INSTDIR\Hoja-rapida-mods-v1.1.pdf"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - Práctica antes del directo.lnk" "$INSTDIR\practica.html" "" "$INSTDIR\herramientas\icono.ico"
  CreateShortcut "$SMPROGRAMS\Se busca\Se busca - Iconos para Stream Deck.lnk" "$INSTDIR\herramientas\streamdeck"
  CreateShortcut "$SMSTARTUP\Se busca - Centro de mando.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\herramientas\centro.vbs"' "$INSTDIR\herramientas\icono.ico"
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
  Delete "$DESKTOP\Se busca.lnk"
  Delete "$DESKTOP\Se busca - Centro de mando.lnk"
  Delete "$SMSTARTUP\Se busca - Centro de mando.lnk"
  ; Los datos guardados (%APPDATA%\SeBusca) se conservan a propósito.
  RMDir /r "$SMPROGRAMS\Se busca"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${CLAVE}"
  DeleteRegKey HKCU "${DESINST}"
SectionEnd
