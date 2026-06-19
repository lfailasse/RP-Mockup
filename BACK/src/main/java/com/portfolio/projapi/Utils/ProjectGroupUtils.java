package com.portfolio.projapi.Utils;

import java.util.List;
import java.util.Map;
import java.util.Set;

public class ProjectGroupUtils {

    private static final List<Set<String>> PEER_GROUPS = List.of(
        Set.of("CER CAMPO GRANDE", "HMRF")
    );

    private static final Map<String, Set<String>> ALIAS_GROUPS = Map.of(
        "MATERNIDADES", Set.of("HMFM", "HMCD", "HMAF", "HMHP", "HMLD")
    );

    public static boolean sameGroup(String a, String b) {
        if (a == null || b == null) return false;
        if (a.equals(b)) return true;
        for (Set<String> group : PEER_GROUPS) {
            if (group.contains(a) && group.contains(b)) return true;
        }
        Set<String> members = ALIAS_GROUPS.get(a);
        return members != null && members.contains(b);
    }
}
