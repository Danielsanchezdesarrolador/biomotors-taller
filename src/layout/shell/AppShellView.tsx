import {PlanBadge} from '../../plans/PlanBadge'
import {BrandLogo} from '../../brand/BrandLogo'
import {planDetail,planLabel} from '../../plans/planStatus'
import {ArrowRight,Bell,ChevronDown,Menu,Search,UserRound,Wrench,X} from 'lucide-react'
import type {ShellViewProps} from './contracts'
/** Presentation only. Navigation/visibility are callbacks; these props grant no access. */
export function AppShellView({screen,items,search,copy,accountControls,preserveNavigationPosition,agendaEnabled,children,searchRef,mobileMenuOpen,showAccount,showNotifications,navigate,onMenuChange,onAccountChange,onNotificationsChange}:ShellViewProps){
  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          className="mobile-overlay"
          type="button"
          aria-label="Cerrar menú"
          onClick={() => onMenuChange(false)}
        />
      )}
      <aside
        className={'sidebar' + (mobileMenuOpen ? ' sidebar-open' : '')}
        aria-label="Menú principal"
      >
        <div className="sidebar-top">
          <button
            className="brand"
            type="button"
            onClick={() => navigate('inicio')}
            aria-label="ByteTorque, ir al inicio"
          >
            <BrandLogo surface="dark" decorative />
          </button>
          <button
            type="button"
            className="menu-close"
            aria-label="Cerrar menú"
            onClick={() => onMenuChange(false)}
          >
            <X size={22} />
          </button>
        </div>
        <p className="sidebar-caption">MENÚ PRINCIPAL</p>
        <nav className="side-nav">
          {items.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              data-screen={id}
              className={'side-link' + (id === screen ? ' active' : '')}
              aria-current={screen === id ? 'page' : undefined}
              onClick={() => navigate(id)}
            >
              <Icon size={20} strokeWidth={1.9} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-end">
          <div className="workshop-info">
            <span className="workshop-badge">
              <Wrench size={23} />
            </span>
            <div>
              <strong>{copy.workshopTitle}</strong>
              <small>{copy.workshopSubtitle}</small>
              <span>{copy.workshopStatus}</span>
            </div>
          </div>
          <p className="sidebar-version">{copy.version}</p>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="mobile-hamburger"
            aria-label="Abrir menú"
            onClick={() => onMenuChange(true)}
          >
            <Menu size={23} />
          </button>
          <span className="shell-mobile-brand">
            <BrandLogo variant="icon" />
          </span>
          <div className="topbar-search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchRef}
              disabled={!search}
              title={
                !search
                  ? 'Disponible cuando se habilite el acceso seguro y el guardado permanente.'
                  : undefined
              }
              aria-label={search?.label ?? 'Búsqueda no disponible'}
              placeholder={
                search
                  ? 'Buscar cliente, vehículo u orden de trabajo...'
                  : 'Búsqueda disponible con acceso seguro'
              }
              value={search?.value ?? ''}
              onChange={(e) => search?.onChange(e.target.value)}
            />
            {search?.value ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => search?.onChange('')}
              >
                <X size={15} />
              </button>
            ) : search ? (
              <span className="shortcut-hint" aria-hidden="true">
                <kbd>Ctrl</kbd>
                <kbd>K</kbd>
              </span>
            ) : null}
          </div>
          <div className="topbar-controls">
            {copy.accountPlan !== undefined && (
              <PlanBadge className="mobile-plan-indicator" plan={copy.accountPlan?.effectivePlan??null} text={planLabel(copy.accountPlan)} detail={'Plan del taller · '+planDetail(copy.accountPlan)}/>
            )}
            <div className="popover-anchor">
              <button
                type="button"
                className="icon-button"
                aria-label="Notificaciones"
                aria-expanded={showNotifications}
                onClick={() => {
                  onNotificationsChange(!showNotifications)
                  onAccountChange(false)
                }}
              >
                <Bell size={21} />
                {copy.notificationDot && <i className="bell-dot" />}
              </button>
              {showNotifications && (
                <div className="top-popover" role="status">
                  <strong>Notificaciones</strong>
                  <p>{copy.notifications}</p>
                </div>
              )}
            </div>
            <span className="top-divider" />
            <div className="popover-anchor">
              <button
                className={'account-trigger'+(copy.personalPlan!==undefined?' personal-account-trigger':'')+(accountControls?' private-account-trigger':'')}
                aria-label="Menú de usuario"
                type="button"
                aria-expanded={showAccount}
                onClick={() => {
                  onAccountChange(!showAccount)
                  onNotificationsChange(false)
                }}
              >
                <span className="avatar">{copy.avatarText ?? <UserRound size={21} />}</span>
                <span className="account-copy">
                  <strong>{copy.accountTitle}</strong>
                  <span className="account-meta">
                    <small>{copy.accountSubtitle}</small>
                    {copy.accountPlan !== undefined && (
                      <PlanBadge className="account-plan-badge" plan={copy.accountPlan?.effectivePlan??null} text={planLabel(copy.accountPlan)} detail={'Plan del taller · '+planDetail(copy.accountPlan)}/>
                    )}
                  </span>
                </span>
                <ChevronDown size={16} />
              </button>
              {showAccount && (
                <div className="top-popover account-popover">
                  {accountControls&&<div className="account-popover-identity">
                    <strong>{copy.accountTitle}</strong>
                    <span>{copy.accountSubtitle}</span>
                  </div>}
                  {copy.personalPlan!==undefined&&<section className="account-plan-summary" aria-label="Licencia personal y plan del taller">
                    <p>Licencia personal<PlanBadge plan={copy.personalPlan?.effectivePlan??null} text={planLabel(copy.personalPlan)} detail={planDetail(copy.personalPlan)}/></p>
                    <p>Plan del taller actual · {copy.workshopTitle}<PlanBadge plan={copy.accountPlan?.effectivePlan??null} text={planLabel(copy.accountPlan??null)} detail={planDetail(copy.accountPlan??null)}/></p>
                  </section>}
                  {accountControls || (
                    <>
                      <strong>ByteTorque</strong>
                      <a className="access-entry-link" href="/#/acceso">
                        Ver pantalla de acceso
                      </a>
                      <p>
                        La autenticación y gestión de talleres se habilitarán en una etapa
                        posterior.
                      </p>
                      <button type="button" onClick={() => navigate('configuracion')}>
                        Ver configuración <ArrowRight size={15} />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-main" id="main-content">
          {children}
        </main>
      </div>
      <nav className={"bottom-nav"+(agendaEnabled?' agenda-bottom':'')} aria-label="Navegación móvil">
        {items.filter(item=>preserveNavigationPosition?['inicio','agenda','ordenes','clientes'].includes(item.id):!agendaEnabled||['inicio','agenda','clientes'].includes(item.id)).map(({ id, compact, icon: Icon }) => (
          <button
            type="button"
            key={id}
              data-screen={id}
            className={'bottom-item' + (screen === id ? ' selected' : '')}
            aria-current={screen === id ? 'page' : undefined}
            onClick={() => navigate(id)}
          >
            <Icon size={22} strokeWidth={screen === id ? 2.3 : 1.8} />
            <span>{compact}</span>
          </button>
        ))}
        {(preserveNavigationPosition||agendaEnabled)&&<button type="button" className="bottom-item" aria-label="Más secciones" onClick={()=>onMenuChange(true)}><Menu size={22}/><span>Más</span></button>}
      </nav>
    </div>
  )
}
