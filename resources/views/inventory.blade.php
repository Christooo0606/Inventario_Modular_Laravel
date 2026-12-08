<!doctype html>
<html lang="es-MX">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#142b26">
  <title>Inventario de TI</title>
  <link rel="icon" href="/static/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/static/styles.css">
  <script src="/static/app.js" defer></script>
</head>
<body>
  <div id="login" class="login-screen" hidden>
    <div class="login-frame">
      <section class="login-panel" aria-labelledby="login-title">
        <div class="login-brand"><img src="/static/favicon.svg" width="42" height="42" alt=""><span>Inventario de TI</span></div>
        <form id="login-form" class="login-card">
          <div class="login-heading"><h1 id="login-title">Iniciar sesión</h1><p>Accede al inventario y a sus evidencias.</p></div>
          <label for="login-user">Usuario<input id="login-user" name="username" required autocomplete="username" maxlength="50" spellcheck="false" autocapitalize="none"></label>
          <div class="login-field"><label for="login-password">Contraseña</label>
            <div class="password-field"><input id="login-password" name="password" type="password" required autocomplete="current-password" maxlength="1024">
              <button id="password-toggle" class="link-button" type="button" aria-controls="login-password" aria-pressed="false">Mostrar</button></div>
          </div>
          <p id="login-error" class="form-error" role="alert" hidden></p>
          <button class="button primary login-submit" type="submit">Entrar</button>
        </form>
        <p class="login-invite">Si recibiste una invitación para revisar, abre el enlace que te compartieron.</p>
      </section>
      <div class="login-visual" aria-hidden="true"><img src="/static/terminal-acceso.webp" width="1080" height="1080" alt=""></div>
    </div>
  </div>
  <div id="application" class="application" hidden>
    <aside class="sidebar" id="sidebar">
      <div class="identity"><img src="/static/favicon.svg" width="36" height="36" alt=""><div><strong>Inventario</strong><span>Equipos y software</span></div></div>
      <div id="project-controls" class="project-controls"></div>
      <nav id="navigation" aria-label="Menú principal"></nav>
      <div id="sidebar-bottom" class="sidebar-bottom"></div>
    </aside>
    <div class="workspace">
      <header class="topbar">
        <div class="breadcrumb" id="breadcrumb"></div>
        <div class="topbar-actions" id="topbar-actions"></div>
      </header>
      <main id="main" tabindex="-1">
        <div id="page-header"></div>
        <div id="metrics"></div>
        <section id="content" class="content-card"></section>
      </main>
    </div>
  </div>
  <aside id="drawer" class="drawer" aria-label="Visor de fotos" hidden></aside>
  <dialog id="dialog" aria-labelledby="dialog-title"></dialog>
  <div id="toasts" class="toasts" role="status" aria-live="polite"></div>
  <noscript>Activa JavaScript para usar el inventario.</noscript>
</body>
</html>
