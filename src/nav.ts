import { createBackNav, getBackNav } from '@dotrino/nav'

/** El «volver» de la página, uno solo para el pueblo y la lista. */
export const nav = () => getBackNav() || createBackNav()
