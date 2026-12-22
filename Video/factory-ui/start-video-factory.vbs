Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

projectFolder = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
serverFile = fso.BuildPath(projectFolder, "factory-ui\server.js")

shell.CurrentDirectory = projectFolder
shell.Run "node.exe """ & serverFile & """", 0, False
