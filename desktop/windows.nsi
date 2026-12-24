; SPDX-License-Identifier: AGPL-3.0-only
Unicode true
RequestExecutionLevel user
Name "LanceMate"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\br.com.lancecerto.desktop"
SetCompressor /SOLID lzma
SetCompressorDictSize 24

!include "MUI2.nsh"
!include "x64.nsh"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\br.com.lancecerto.desktop"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Spanish"

LangString closeApp ${LANG_PORTUGUESEBR} "Feche o LanceMate e tente novamente."
LangString closeApp ${LANG_ENGLISH} "Close LanceMate and try again."
LangString closeApp ${LANG_SPANISH} "Cierra LanceMate e inténtalo de nuevo."
LangString wrongArch ${LANG_PORTUGUESEBR} "Este instalador requer Windows de 64 bits."
LangString wrongArch ${LANG_ENGLISH} "This installer requires 64-bit Windows."
LangString wrongArch ${LANG_SPANISH} "Este instalador requiere Windows de 64 bits."

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "$(wrongArch)"
    SetErrorLevel 1
    Quit
  ${EndIf}
  SetShellVarContext current
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\br.com.lancecerto.desktop"
FunctionEnd

Function un.onInit
  SetShellVarContext current
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\br.com.lancecerto.desktop"
FunctionEnd

Section "LanceMate"
  SetOutPath "$INSTDIR"
  ClearErrors
  File /r "${PAYLOAD}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  ; The shortcut of the old name goes away on update.
  Delete "$SMPROGRAMS\Lance Certo.lnk"
  CreateShortCut "$SMPROGRAMS\LanceMate.lnk" "$INSTDIR\lance-certo.exe"
  IfErrors install_failed
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "LanceMate"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\lance-certo.exe"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1
  IfErrors install_failed
  Goto install_done
install_failed:
  Abort "$(closeApp)"
install_done:
SectionEnd

Section "Uninstall"
  ClearErrors
  !include "${REMOVE_FILES}"
  Delete "$SMPROGRAMS\LanceMate.lnk"
  Delete "$SMPROGRAMS\Lance Certo.lnk"
  DeleteRegKey HKCU "${UNINSTALL_KEY}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Goto remove_done
remove_failed:
  Abort "$(closeApp)"
remove_done:
SectionEnd
