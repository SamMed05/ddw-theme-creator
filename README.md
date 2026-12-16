# .ddw Theme Creator & Editor

Web app to create, convert, and edit `.ddw` dynamic desktop themes for [WinDynamicDesktop](https://github.com/t1m0thyj/WinDynamicDesktop).

> [!NOTE]
> This fork adds support for **editing existing `.ddw` files** (load a `.ddw` theme, reorder or move images across Sunrise/Day/Sunset/Night categories, remove or add images, update theme name and credits, and re-export as `.ddw`), along with fixes for category drag-and-drop oscillation, right-side category drop detection, and `.heic` drag-over rejection. It's built on [@the-snesler's modernized fork](https://github.com/the-snesler/ddw-theme-creator) of the original [@gdstewart's theme creator](https://github.com/gdstewart/ddw-theme-creator).

[Click to use!](https://sammed05.github.io/ddw-theme-creator/)

#### Features

* Create .ddw file from a set of images
* Create .ddw file from a single image by modifying brightness
* Convert .heic file to .ddw file
* Edit existing .ddw file

#### Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:5173/ddw-theme-creator/` in your browser. To create a production build:

```bash
npm run build
```

#### Links

* [WinDynamicDesktop](https://github.com/t1m0thyj/WinDynamicDesktop)
* Original author of the theme creator: [gdstewart/ddw-theme-creator](https://github.com/gdstewart/ddw-theme-creator)
* Modernized fork (React Router 7, TypeScript, GitHub Pages, image delete button, and other improvements): [the-snesler/ddw-theme-creator](https://github.com/the-snesler/ddw-theme-creator)
