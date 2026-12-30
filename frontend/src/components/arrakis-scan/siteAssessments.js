// Only a successful site catalogue lookup can establish simulation-only status.
export function validSiteList(sites) {
  return Array.isArray(sites) && sites.every(site =>
    typeof site?.site_id === 'string' && site.site_id.trim().length > 0);
}

export function resolveRegistration(sites, siteId) {
  if (sites === undefined) return { message: 'Checking site registration...' };
  if (!validSiteList(sites)) {
    return { message: 'Unable to verify site registration. The database site list is unavailable.' };
  }
  const site = sites.find(item => item.site_id === siteId);
  if (!site) {
    return { message: 'Simulation-only location. Assessment history and new assessments require a registered extraction site.' };
  }
  return { site };
}

// Each selection owns its requests, including the refresh after a successful POST.
export function siteAssessments(site, api, update) {
  let disposed = false;
  let busy = false;

  async function run(create = false) {
    if (disposed || busy || !site || (create && !site.region_id)) return;
    busy = true;
    update({ loading: !create, creating: create, error: '', createError: '' });
    let saved = false;
    try {
      if (create) {
        await api.create(site);
        if (disposed) return;
        saved = true;
      }
      const result = await api.history(site.site_id);
      if (disposed) return;
      if (!Array.isArray(result?.assessments) ||
          (result.site_id != null && result.site_id !== site.site_id)) {
        throw new Error('Invalid assessment history');
      }
      update({ assessments: result.assessments });
    } catch (error) {
      if (disposed) return;
      if (create && !saved) {
        update({ createError: error.message || 'Unable to create assessment.' });
      } else {
        update({ error: saved
          ? 'Assessment saved, but history could not be refreshed.'
          : 'Unable to load threat intelligence.' });
      }
    } finally {
      busy = false;
      if (!disposed) update({ loading: false, creating: false });
    }
  }

  return {
    load: () => run(),
    create: () => run(true),
    dispose: () => { disposed = true; },
  };
}
