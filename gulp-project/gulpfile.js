const { src, dest, series, parallel, watch } = require('gulp');
const { rm } = require('node:fs/promises');
const path = require('node:path');
const sass = require('gulp-sass')(require('sass'));
const terser = require('gulp-terser');
const browser = require('browser-sync').create();

function clean() {
  return rm(path.join(__dirname, 'dist'), { recursive: true, force: true });
}

function styles() {
  return src('src/scss/style.scss')
    .pipe(sass({ outputStyle: 'compressed' }))
    .pipe(dest('dist/css'));
}

function scripts() {
  return src('src/js/*.js').pipe(terser()).pipe(dest('dist/js'));
}

function assets() {
  return src(['src/index.html', 'src/css/reset.css', 'src/img/**/*'], { base: 'src' })
    .pipe(dest('dist'));
}

function serve(done) {
  browser.init({ server: 'dist', listen: '127.0.0.1', open: false, ui: false }, done);
}

function reload(done) {
  browser.reload();
  done();
}

function observe() {
  return watch('src/**/*', series(build, reload));
}

const build = series(clean, parallel(styles, scripts, assets));
exports.build = build;
exports.default = series(build, serve, observe);
