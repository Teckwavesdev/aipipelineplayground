## Goal
Add `hello world.txt` and `hello 2.txt` to the .NET Hello World sample so both requested plain-text artifacts are discoverable in the project without changing the console application's behavior.

## Functional Spec
- The `HelloWorld` project contains a file named exactly `hello world.txt`, including the lowercase letters, embedded space, and `.txt` extension.
- The `HelloWorld` project also contains a separate file named exactly `hello 2.txt`, including the lowercase letters, embedded space, and `.txt` extension.
- Both files are tracked source artifacts and remain present after a normal project build.
- Adding the files does not change the application's `Hello, World!` console output, exit status, or build requirements.

## Technical Approach
- `main/HelloWorld/HelloWorld.csproj` — use the existing `Microsoft.NET.Sdk` `<Project>` as the project boundary and place both text files beside this file in `HelloWorld/`; retain the existing `<PropertyGroup>` unchanged because SDK-style projects already expose non-code files as project items and neither artifact needs compilation or output-copy metadata.
- `main/HelloWorld/Program.cs` — preserve the existing top-level `Console.WriteLine("Hello, World!")` statement unchanged; it has no file-reading caller or consumer to update, so the new artifacts remain independent of runtime execution.
- `main/README.md` — retain the existing `Running the .NET Hello World sample` instructions and their `dotnet build HelloWorld` and `dotnet run --project HelloWorld` integration points; use those documented commands to confirm the added files do not alter the sample's established behavior.

## Acceptance Criteria
- [ ] Given the repository checkout, when `HelloWorld/` is inspected, then tracked files named exactly `hello world.txt` and `hello 2.txt` are present.
- [ ] Given a clean checkout with the .NET 8 SDK, when `dotnet build HelloWorld` is run, then the build succeeds.
- [ ] Given the two text files are present, when `dotnet run --project HelloWorld` is run, then standard output is exactly `Hello, World!` followed by a newline and the process exits with status code 0.
- [ ] Neither text file is generated under `HelloWorld/bin/` or `HelloWorld/obj/`, and a build does not remove or rename either source file.

## Open Questions
What exact text, if any, should `hello world.txt` and `hello 2.txt` contain? The task and reviewer feedback specify only their filenames.