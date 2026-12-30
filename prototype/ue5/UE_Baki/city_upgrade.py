"""Offer a local source refresh only when a previously installed city needs it."""
import install_city as city
import runtime_source as code


def check_or_update(runtime, project, source, ask):
    """Return False on cancellation. All other failures stop the launcher."""
    city.check_marker(runtime)
    try:
        code.check_source(runtime, source, project=project)
    except ValueError:
        city.runtime_inputs(runtime)
        folder = runtime / 'Source'
        stamp = code.recorded(folder)
        current = code.snapshot(folder)
        if stamp is not None:
            # A local edit is not an offer to replace the user's work.
            code.compare(current, stamp['files'])
        # Resolve the new code before asking. An exported build uses its
        # embedded modules. A checkout needs the pinned local source or cache.
        target = code.expected(runtime, source, project=project)
        print('Bakı üçün Runtime kodu bu layihədən fərqlənir.')
        print('Oyunu və redaktoru bağla. Əvvəlki Source qovluğu ayrıca saxlanacaq.')
        print('Şəhər faylları dəyişmir. Yenidən endirmə tələb olunmur.')
        if ask('Kodu yoxlayıb yeniləmək üçün Y yaz. Enter ləğv edir. ').strip().upper() != 'Y':
            return False
        if (code.recorded(folder) != stamp or code.snapshot(folder) != current
                or code.expected(runtime, source, project=project) != target):
            raise ValueError('Təsdiq zamanı mənbə dəyişdi. Başlatma faylını yenidən aç.')
        # refresh also recognises only exact known versions of unstamped
        # installations, and retains the original Source directory on disk.
        backup = city.refresh(runtime, source, project=project)
        if backup is not None:
            print('Əvvəlki kod saxlanıldı', backup)
    city.check(runtime, source, project=project)
    return True
