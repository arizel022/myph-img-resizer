
### image-resizer

* Takes all photos from `input/` and all nested folders.

* Generates 4 JPG versions:
- `1.jpg`
- `1-2x.jpg`
- `1-mob.jpg`
- `1-mob-2x.jpg`

* It places them in `output/`, preserving the folder structure.

* For each generated JPG, it runs `@squoosh/cli`:

* creates a compressed jpg
* creates a webp

* Stores compressed versions in a separate `compressed/` folder with the same structure.

## Folder `compressed/` will contain final files versions

------------------------

## Run
```bash
node resize-images.js
```

------------------------

## Install
```bash
npm install sharp
npm install --save-dev @squoosh/cli 
```

------------------------

## Notes
*Squoosh requires an older Node version.*
It works with this one: [https://nodejs.org/download/release/v16.20.2/]



------------------------------------------------------------------------




## Additional Commands for Squoosh (Unrelated to Program Functionality)

*Processes all files in the folder, replacing them with compressed JPGs.*
```bash
npx @squoosh/cli --mozjpeg '{"quality":75}' *.jpg
```


*It will process all files in the folder and place the resulting JPGs into the 'compressed' folder.*
```bash
npx @squoosh/cli --mozjpeg '{"quality":75}' -d compressed *.jpg
```


*Processes all files in the folder and places the resulting JPG/WebP files into the 'compressed' folder.*
```bash
find . -maxdepth 1 -type f \( -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" \) -print0 | xargs -0 -I {} sh -c 'npx @squoosh/cli --mozjpeg '{"quality":75}' -d compressed "{}"; npx @squoosh/cli --webp '{"quality":75}' -d compressed "{}";'
```

## Details

`find . -maxdepth 1 -type f \( -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" \) -print0`
This part searches for all files with the extensions `.jpg`, `.jpeg`, and `.png` in the current directory (excluding subdirectories).
`-maxdepth 1` limits the search to the current directory only.
`-print0` is used to safely handle files containing spaces and other special characters in their names.

`xargs -0 -I {}`
`xargs -0` accepts the output from `find -print0`.
`-I {}` replaces `{}` with the name of each found file.

`sh -c '...'`
`sh -c` executes the commands enclosed in quotes for each file.

`npx @squoosh/cli --mozjpeg '{"quality":75}' -d compressed "{}"`
This part compresses the file using MozJPEG and saves the result to the `compressed` folder.

`npx @squoosh/cli --webp '{"quality":75}' -d compressed "{}"`
This part compresses the same file using WebP and also saves the result to the `compressed` folder.